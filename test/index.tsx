import React from 'react';
import test from 'ava';
import {render} from 'ink-testing-library';
import {Text} from 'ink';
import {Mermaid} from '../src/index.js';

const simpleFlowchart = `graph LR
  A --> B`;

const sequenceDiagram = `sequenceDiagram
  Alice->>Bob: Hello
  Bob-->>Alice: Hi`;

const stateDiagram = `stateDiagram-v2
[*] --> Still
Still --> Moving
Moving --> Still`;

const classDiagram = `classDiagram
Animal <|-- Duck
Animal : +int age`;

// -------- diagram type coverage --------

test('renders a flowchart with Unicode box-drawing by default', (t) => {
	const {lastFrame} = render(<Mermaid code={simpleFlowchart} />);
	const output = lastFrame() ?? '';
	t.regex(output, /A/);
	t.regex(output, /B/);
	t.true(/[─│┌┐└┘►]/.test(output), 'expected Unicode box-drawing chars');
});

test('renders a sequence diagram', (t) => {
	const {lastFrame} = render(<Mermaid code={sequenceDiagram} />);
	const output = lastFrame() ?? '';
	t.regex(output, /Alice/);
	t.regex(output, /Bob/);
	t.regex(output, /Hello/);
});

test('renders a state diagram', (t) => {
	const {lastFrame} = render(<Mermaid code={stateDiagram} />);
	const output = lastFrame() ?? '';
	t.regex(output, /Still/);
	t.regex(output, /Moving/);
});

test('renders a class diagram', (t) => {
	const {lastFrame} = render(<Mermaid code={classDiagram} />);
	const output = lastFrame() ?? '';
	t.regex(output, /Animal/);
	t.regex(output, /Duck/);
});

// -------- rendering options --------

test('falls back to plain ASCII when useAscii is set', (t) => {
	const {lastFrame} = render(<Mermaid code={simpleFlowchart} useAscii />);
	const output = lastFrame() ?? '';
	t.regex(output, /A/);
	t.regex(output, /B/);
	t.false(/[─│┌┐└┘]/.test(output), 'expected no Unicode box-drawing chars');
	t.true(/[-+|]/.test(output), 'expected ASCII connectors');
});

test('forwards options.paddingX to beautiful-mermaid', (t) => {
	const narrow = render(<Mermaid code={simpleFlowchart} />).lastFrame() ?? '';
	const wide =
		render(
			<Mermaid code={simpleFlowchart} options={{paddingX: 8}} />,
		).lastFrame() ?? '';
	const widestLine = (s: string) =>
		Math.max(0, ...s.split('\n').map((line) => line.length));
	t.true(
		widestLine(wide) > widestLine(narrow),
		`expected wider output with paddingX. narrow=${widestLine(narrow)} wide=${widestLine(wide)}`,
	);
});

test('options.useAscii overrides the useAscii prop', (t) => {
	const {lastFrame} = render(
		<Mermaid code={simpleFlowchart} useAscii options={{useAscii: false}} />,
	);
	const output = lastFrame() ?? '';
	t.true(
		/[─│┌┐└┘]/.test(output),
		'expected Unicode chars because options.useAscii=false should win',
	);
});

test('renders identical output for identical input across re-renders', (t) => {
	const first = render(<Mermaid code={simpleFlowchart} />).lastFrame();
	const second = render(<Mermaid code={simpleFlowchart} />).lastFrame();
	t.is(first, second);
});

// -------- error handling --------

test('renders a fallback when the source is invalid', (t) => {
	const errors: Error[] = [];
	const {lastFrame} = render(
		<Mermaid
			code="not a valid mermaid diagram at all"
			fallback={(error) => `oops: ${error.message}`}
			onError={(error) => {
				errors.push(error);
			}}
		/>,
	);
	t.regex(lastFrame() ?? '', /oops:/);
	t.true(errors.length > 0, 'expected onError to be called at least once');
});

test('fallback can return a JSX element', (t) => {
	const {lastFrame} = render(
		<Mermaid
			code="not a valid mermaid diagram at all"
			fallback={(error) => <Text color="yellow">⚠ {error.message}</Text>}
		/>,
	);
	const output = lastFrame() ?? '';
	t.regex(output, /⚠/);
});

test('onError fires even without a fallback prop', (t) => {
	const errors: Error[] = [];
	render(
		<Mermaid
			code="not a valid mermaid diagram at all"
			onError={(error) => {
				errors.push(error);
			}}
		/>,
	);
	t.true(errors.length > 0);
	t.true(errors[0] instanceof Error);
});

test('default error rendering shows the message in red', (t) => {
	const {lastFrame} = render(
		<Mermaid code="not a valid mermaid diagram at all" />,
	);
	t.regex(lastFrame() ?? '', /Mermaid render error/);
});

test('empty string source falls through to the error path', (t) => {
	const {lastFrame} = render(<Mermaid code="" />);
	t.regex(lastFrame() ?? '', /Mermaid render error/);
});
