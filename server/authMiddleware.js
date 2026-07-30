export const requireAuth = (request, response, next) => {
  if (!request.session?.user) {
    return response.status(401).json({ message: '请先登录后再访问。' })
  }

  return next()
}
