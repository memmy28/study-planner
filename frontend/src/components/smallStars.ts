export const smallStars = [
  { size: 15, top: -10, left: 0, rotate: -14 },
  { size: 10, top: 5, left: 13, rotate: 20 },
  { size: 12, top: -7, left: 27, rotate: 8 },
]

export const randomOffset = (max: number) => (Math.random() * 2 - 1) * max

export const createSmallStarStyles = (maxAngle = 0, maxShift = 0) =>
  smallStars.map(({ rotate }) => ({
    rotate: `${rotate + randomOffset(maxAngle)}deg`,
    translate: `${randomOffset(maxShift)}px ${randomOffset(maxShift)}px`,
  }))
