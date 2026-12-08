function async_handler(handler) {
  return function handle_async(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

module.exports = async_handler;
