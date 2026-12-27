export function createDoubleEliminationBracket(teamCount) {
    if (!Number.isInteger(teamCount) || teamCount < 2 || teamCount > 10) {
        throw new RangeError('Jumlah tim harus antara 2 dan 10.');
    }

    const capacity = 2 ** Math.ceil(Math.log2(teamCount));
    const seedOrder = [1, 2];
    while (seedOrder.length < capacity) {
        const nextSize = seedOrder.length * 2;
        const nextOrder = [];
        seedOrder.forEach(seed => nextOrder.push(seed, nextSize + 1 - seed));
        seedOrder.splice(0, seedOrder.length, ...nextOrder);
    }

    const upperRounds = [];
    const roundCount = Math.log2(capacity);
    for (let roundIndex = 0; roundIndex < roundCount; roundIndex++) {
        const matchCount = capacity / (2 ** (roundIndex + 1));
        const round = [];
        for (let index = 0; index < matchCount; index++) {
            const match = {
                id: `U${roundIndex + 1}M${index + 1}`,
                round: `Ronde ${roundIndex + 1}`,
                first: null,
                second: null
            };
            if (roundIndex === 0) {
                const firstSeed = seedOrder[index * 2];
                const secondSeed = seedOrder[index * 2 + 1];
                match.first = firstSeed <= teamCount ? { type: 'team', index: firstSeed - 1 } : { type: 'bye' };
                match.second = secondSeed <= teamCount ? { type: 'team', index: secondSeed - 1 } : { type: 'bye' };
            } else {
                match.first = { type: 'match', id: upperRounds[roundIndex - 1][index * 2].id, result: 'winner' };
                match.second = { type: 'match', id: upperRounds[roundIndex - 1][index * 2 + 1].id, result: 'winner' };
            }
            round.push(match);
        }
        upperRounds.push(round);
    }

    const lowerRounds = [];
    if (roundCount > 1) {
        const firstLowerRound = [];
        for (let index = 0; index < capacity / 4; index++) {
            firstLowerRound.push({
                id: `L1M${index + 1}`,
                round: 'Ronde 1',
                first: { type: 'match', id: upperRounds[0][index * 2].id, result: 'loser' },
                second: { type: 'match', id: upperRounds[0][index * 2 + 1].id, result: 'loser' }
            });
        }
        lowerRounds.push(firstLowerRound);

        let previousLowerRound = firstLowerRound;
        for (let upperRoundIndex = 1; upperRoundIndex < roundCount; upperRoundIndex++) {
            if (upperRoundIndex > 1) {
                const consolidationRound = [];
                for (let index = 0; index < previousLowerRound.length / 2; index++) {
                    consolidationRound.push({
                        id: `L${lowerRounds.length + 1}M${index + 1}`,
                        round: `Ronde ${lowerRounds.length + 1}`,
                        first: { type: 'match', id: previousLowerRound[index * 2].id, result: 'winner' },
                        second: { type: 'match', id: previousLowerRound[index * 2 + 1].id, result: 'winner' }
                    });
                }
                lowerRounds.push(consolidationRound);
                previousLowerRound = consolidationRound;
            }

            const dropRound = [];
            upperRounds[upperRoundIndex].forEach((upperMatch, index) => {
                dropRound.push({
                    id: `L${lowerRounds.length + 1}M${index + 1}`,
                    round: `Ronde ${lowerRounds.length + 1}`,
                    first: { type: 'match', id: previousLowerRound[index].id, result: 'winner' },
                    second: { type: 'match', id: upperMatch.id, result: 'loser' }
                });
            });
            lowerRounds.push(dropRound);
            previousLowerRound = dropRound;
        }
    }

    const upperFinal = upperRounds[upperRounds.length - 1][0];
    const lowerFinal = lowerRounds.length
        ? { type: 'match', id: lowerRounds[lowerRounds.length - 1][0].id, result: 'winner' }
        : { type: 'match', id: upperFinal.id, result: 'loser' };

    const final = {
        id: 'GF',
        round: 'Grand Final',
        first: { type: 'match', id: upperFinal.id, result: 'winner' },
        second: lowerFinal
    };
    return {
        upperRounds,
        lowerRounds,
        final,
        finalReset: {
            id: 'GF2',
            round: 'Grand Final Reset',
            first: final.first,
            second: final.second
        }
    };
}

export function resolveDoubleEliminationBracket(bracket, teamNames, matchData = {}) {
    const results = new Map();
    const resolveSource = source => {
        if (source.type === 'bye') return { team: null, known: true };
        if (source.type === 'team') {
            const name = teamNames[source.index];
            const team = typeof name === 'string' ? name.trim() : '';
            return { team: team || null, known: Boolean(team) };
        }
        const result = results.get(source.id);
        return result
            ? { team: result[source.result], known: result[`${source.result}Known`] }
            : { team: null, known: false };
    };

    const resolveMatch = match => {
        const first = resolveSource(match.first);
        const second = resolveSource(match.second);
        const data = matchData[match.id] || {};
        let winner = null;
        let loser = null;
        let winnerKnown = false;
        let loserKnown = false;
        let isBye = false;
        let winnerSide = null;

        if (first.known && second.known && Boolean(first.team) !== Boolean(second.team)) {
            winner = first.team || second.team;
            winnerSide = first.team ? 'first' : 'second';
            winnerKnown = true;
            loserKnown = true;
            isBye = true;
        } else if (first.known && second.known && !first.team && !second.team) {
            winnerKnown = true;
            loserKnown = true;
        } else if (first.team && second.team && data.status === 'SELESAI') {
            if (data.winnerSide === 'first') {
                winner = first.team;
                loser = second.team;
                winnerSide = 'first';
            } else if (data.winnerSide === 'second') {
                winner = second.team;
                loser = first.team;
                winnerSide = 'second';
            }
            winnerKnown = Boolean(data.winnerSide);
            loserKnown = Boolean(data.winnerSide);
        }

        const resolved = { first: first.team, second: second.team, winner, loser, winnerSide, winnerKnown, loserKnown, isBye };
        results.set(match.id, resolved);
        return resolved;
    };

    bracket.upperRounds.forEach(round => round.forEach(resolveMatch));
    bracket.lowerRounds.forEach(round => round.forEach(resolveMatch));
    const final = resolveMatch(bracket.final);
    const finalReset = resolveMatch(bracket.finalReset);
    return { results, final, finalReset };
}

export function escapeBracketHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}
