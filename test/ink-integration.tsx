import React, {useState} from 'react';
import test from 'ava';
import {render} from 'ink-testing-library';
import {Box, Text} from 'ink';
import {Mermaid} from '../src/index.js';

// These tests exercise the component inside realistic Ink trees: composed with
// <Box> and <Text>, mounted next to siblings, with dynamic props.

const flowA = `graph LR
  A --> B`;

const flowB = `graph LR
  X --> Y`;

test('renders inside a <Box> with a border', (t) => {
	const {lastFrame} = render(
		<Box borderStyle="round" paddingX={1}>
			<Mermaid code={flowA} />
		</Box>,
	);
	const output = lastFrame() ?? '';
	t.regex(output, /A/);
	t.regex(output, /B/);
	t.regex(output, /[╭╮╯╰─│]/, 'expected Ink border characters');
});

test('renders alongside a <Text> header', (t) => {
	const {lastFrame} = render(
		<Box flexDirection="column">
			<Text bold>Architecture</Text>
			<Mermaid code={flowA} />
		</Box>,
	);
	const output = lastFrame() ?? '';
	t.regex(output, /Architecture/);
	t.regex(output, /A/);
	t.regex(output, /B/);
});

test('stacks multiple <Mermaid> components vertically', (t) => {
	const {lastFrame} = render(
		<Box flexDirection="column" rowGap={1}>
			<Mermaid code={flowA} />
			<Mermaid code={flowB} />
		</Box>,
	);
	const output = lastFrame() ?? '';
	t.regex(output, /A/);
	t.regex(output, /B/);
	t.regex(output, /X/);
	t.regex(output, /Y/);
});

test('renders side-by-side with another diagram via flexDirection=row', (t) => {
	const {lastFrame} = render(
		<Box flexDirection="row" columnGap={2}>
			<Mermaid code={flowA} />
			<Mermaid code={flowB} />
		</Box>,
	);
	const output = lastFrame() ?? '';
	t.regex(output, /A/);
	t.regex(output, /X/);
	// Both labels should share the same row when laid out horizontally.
	const sharedRow = output
		.split('\n')
		.some((line) => line.includes('A') && line.includes('X'));
	t.true(sharedRow, 'expected at least one row to contain both labels');
});

test('updates output when the code prop changes', (t) => {
	const {lastFrame, rerender} = render(<Mermaid code={flowA} />);
	t.regex(lastFrame() ?? '', /A/);
	t.regex(lastFrame() ?? '', /B/);

	rerender(<Mermaid code={flowB} />);
	const updated = lastFrame() ?? '';
	t.regex(updated, /X/);
	t.regex(updated, /Y/);
	t.notRegex(updated, /A.*B/);
});

test('updates output when useAscii toggles', (t) => {
	const {lastFrame, rerender} = render(<Mermaid code={flowA} />);
	t.true(/[─│┌┐└┘]/.test(lastFrame() ?? ''));

	rerender(<Mermaid code={flowA} useAscii />);
	t.false(/[─│┌┐└┘]/.test(lastFrame() ?? ''));
});

test('works inside a functional component holding state', (t) => {
	function Harness({source}: {readonly source: string}) {
		// State is read but never updated — verifies the component renders
		// cleanly when its source flows through a useState hook.
		const [code, setCode] = useState(source);
		void setCode;
		return <Mermaid code={code} />;
	}

	const {lastFrame} = render(<Harness source={flowA} />);
	const output = lastFrame() ?? '';
	t.regex(output, /A/);
	t.regex(output, /B/);
});

test('does not break sibling components when the source is invalid', (t) => {
	const {lastFrame} = render(
		<Box flexDirection="column">
			<Text>header</Text>
			<Mermaid code="not valid" />
			<Text>footer</Text>
		</Box>,
	);
	const output = lastFrame() ?? '';
	t.regex(output, /header/);
	t.regex(output, /footer/);
	t.regex(output, /Mermaid render error/);
});

test('respects a wrapping <Box width> as an upper bound for the frame', (t) => {
	// Ink clips overflow at <Box width>. With a large diagram inside a narrow
	// Box, the rendered frame should not exceed the parent width.
	const {lastFrame} = render(
		<Box width={20}>
			<Mermaid
				code={`graph LR
  A --> B --> C --> D --> E --> F --> G`}
			/>
		</Box>,
	);
	const output = lastFrame() ?? '';
	const widest = Math.max(0, ...output.split('\n').map((line) => line.length));
	t.true(widest <= 20, `expected width <= 20, got ${widest}`);
});

test('a conditional <Mermaid> can be toggled on and off', (t) => {
	function Harness({show}: {readonly show: boolean}) {
		return (
			<Box flexDirection="column">
				<Text>always</Text>
				{show ? <Mermaid code={flowA} /> : null}
			</Box>
		);
	}

	const {lastFrame, rerender} = render(<Harness show={false} />);
	t.regex(lastFrame() ?? '', /always/);
	t.notRegex(lastFrame() ?? '', /A/);

	rerender(<Harness show />);
	t.regex(lastFrame() ?? '', /A/);
	t.regex(lastFrame() ?? '', /B/);

	rerender(<Harness show={false} />);
	t.regex(lastFrame() ?? '', /always/);
});
