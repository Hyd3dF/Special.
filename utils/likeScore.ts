const calculateLikeScore = (likeCount: number) => {
  if (!Number.isFinite(likeCount) || likeCount <= 0) {
    return 0;
  }

  return Math.sqrt(likeCount);
};

export { calculateLikeScore };
