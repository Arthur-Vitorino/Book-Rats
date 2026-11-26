// Mock of lucide-react-native for Jest (node) environment.
// Icons render as empty elements to avoid loading react-native-svg.
const React = require('react');

const Icon = ({ size, color, ...props }) =>
  React.createElement('icon', { size, color, ...props });

module.exports = {
  ArrowLeft: Icon,
  Menu: Icon,
};
