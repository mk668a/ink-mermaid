import React from 'react';
import test from 'ava';
import {render} from 'ink-testing-library';
import {Mermaid} from '../src/index.js';

const simpleFlowchart = `graph LR
  A --> B`;

test('renders a flowchart with Unicode box-drawing by default', (t) => {
	const {lastFrame} = render(<Mermaid code={simpleFlowchart} />);
	const output = lastFrame() ?? '';
	t.regex(output, /A/);
	t.regex(output, /B/);
	t.true(/[─│┌┐└┘►]/.test(output), 'expected Unicode box-drawing chars');
});

test('falls back to plain ASCII when useAscii is set', (t) => {
	const {lastFrame} = render(<Mermaid code={simpleFlowchart} useAscii />);
	const output = lastFrame() ?? '';
	t.regex(output, /A/);
	t.regex(output, /B/);
	t.false(/[─│┌┐└┘]/.test(output), 'expected no Unicode box-drawing chars');
	t.true(/[-+|]/.test(output), 'expected ASCII connectors');
});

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
	t.is(errors.length, 1);
});

test('default error rendering shows the message in red', (t) => {
	const {lastFrame} = render(
		<Mermaid code="not a valid mermaid diagram at all" />,
	);
	t.regex(lastFrame() ?? '', /Mermaid render error/);
});
