import { Component } from "react";

export class ModelErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) return null;
    return this.props.children;
  }
}
