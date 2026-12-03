"use client";

import { Component } from "react";

export default class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.warn("Ocean scene unavailable — using static fallback.", error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
