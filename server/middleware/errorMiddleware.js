// Centralised error handler
module.exports = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Server error';

  if (err.name === 'ValidationError') status = 400;          // mongoose validation
  if (err.name === 'CastError') { status = 400; message = 'Invalid id'; }
  if (err.code === 11000) { status = 400; message = 'Email already registered'; } // duplicate key

  console.log('Error:', message);
  res.status(status).json({ message });
};
