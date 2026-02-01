const COMMENT_WEIGHT = 1.6;

const calculateCommentScore = (commentCount: number) => {
  if (!Number.isFinite(commentCount) || commentCount <= 0) {
    return 0;
  }

  return Math.sqrt(commentCount) * COMMENT_WEIGHT;
};

export { calculateCommentScore };
