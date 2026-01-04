// 邏輯來源自 packages/score/src/index.ts
export function calculateLevel(score, count) {
  const avgScore = score / count;
  if (avgScore > 3.5) return 'high';
  if (avgScore < 2.5) return 'low';
  return 'neutral';
}

export function processAnswers(answers) {
  const result = {};
  answers.forEach(answer => {
    if (!result[answer.domain]) {
      result[answer.domain] = { score: 0, count: 0, result: 'neutral', facets: {} };
    }
    const domain = result[answer.domain];
    domain.score += answer.score;
    domain.count++;

    if (answer.facet !== undefined) {
      if (!domain.facets[answer.facet]) {
        domain.facets[answer.facet] = { score: 0, count: 0, result: 'neutral' };
      }
      const facet = domain.facets[answer.facet];
      facet.score += answer.score;
      facet.count++;
    }
  });

  Object.values(result).forEach(domain => {
    domain.result = calculateLevel(domain.score, domain.count);
    Object.values(domain.facets).forEach(f => {
      f.result = calculateLevel(f.score, f.count);
    });
  });
  return result;
}