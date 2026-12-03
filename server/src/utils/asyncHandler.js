/**
 * Wraps async Express route handlers and forwards rejections to error middleware.
 */
export default function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
