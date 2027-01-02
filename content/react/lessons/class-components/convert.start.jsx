import { Component } from "react";

export default class Toggle extends Component {
  state = { on: false };

  componentDidMount() {
    document.title = this.props.label + ": нет";
  }

  componentDidUpdate() {
    document.title = this.props.label + (this.state.on ? ": да" : ": нет");
  }

  componentWillUnmount() {
    document.title = "StackStep";
  }

  render() {
    return (
      <button
        aria-pressed={this.state.on}
        onClick={() => this.setState((s) => ({ on: !s.on }))}
      >
        {this.props.label}
      </button>
    );
  }
}

export function Preview() {
  return <Toggle label="Звук" />;
}
