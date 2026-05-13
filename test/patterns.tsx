import React from 'react';
import test, {type ExecutionContext} from 'ava';
import {render} from 'ink-testing-library';
import {Mermaid} from '../src/index.js';

// Smoke tests across the breadth of Mermaid syntax `beautiful-mermaid` claims to
// support. We assert only that the rendered frame is non-empty and contains the
// expected text labels — exact box-art is brittle and owned by `beautiful-mermaid`.

const renders = (t: ExecutionContext, code: string, mustContain: string[]) => {
	const {lastFrame} = render(<Mermaid code={code} />);
	const output = lastFrame() ?? '';
	t.true(output.length > 0, `expected non-empty render for:\n${code}`);
	t.notRegex(
		output,
		/Mermaid render error/,
		`expected successful render but got error for:\n${code}`,
	);
	for (const label of mustContain) {
		t.true(output.includes(label), `expected output to contain "${label}"`);
	}
};

// -------- flowchart directions --------

test('flowchart TD', renders, 'flowchart TD\n  A --> B', ['A', 'B']);
test('flowchart LR', renders, 'flowchart LR\n  A --> B', ['A', 'B']);
test('flowchart RL', renders, 'flowchart RL\n  A --> B', ['A', 'B']);
test('flowchart BT', renders, 'flowchart BT\n  A --> B', ['A', 'B']);
test('graph TB alias', renders, 'graph TB\n  A --> B', ['A', 'B']);

// -------- node shapes --------

test('shape rectangle', renders, 'graph LR\n  A[Rect] --> B', ['Rect']);
test('shape rounded', renders, 'graph LR\n  A(Rounded) --> B', ['Rounded']);
test('shape diamond', renders, 'graph LR\n  A{Decision} --> B', ['Decision']);
test('shape circle', renders, 'graph LR\n  A((Circle)) --> B', ['Circle']);
test('shape stadium', renders, 'graph LR\n  A([Stadium]) --> B', ['Stadium']);
test('shape subroutine', renders, 'graph LR\n  A[[Sub]] --> B', ['Sub']);
test('shape cylinder', renders, 'graph LR\n  A[(DB)] --> B', ['DB']);
test('shape hexagon', renders, 'graph LR\n  A{{Hex}} --> B', ['Hex']);
test('shape asymmetric', renders, 'graph LR\n  A>Asym] --> B', ['Asym']);
test('shape parallelogram', renders, 'graph LR\n  A[/Para/] --> B', ['Para']);
test('shape trapezoid', renders, 'graph LR\n  A[/Trap\\] --> B', ['Trap']);

// -------- edge styles --------

test('edge solid', renders, 'graph LR\n  A --> B', ['A', 'B']);
test('edge thick', renders, 'graph LR\n  A ==> B', ['A', 'B']);
test('edge dotted', renders, 'graph LR\n  A -.-> B', ['A', 'B']);
test('edge no arrow', renders, 'graph LR\n  A --- B', ['A', 'B']);
// Known `beautiful-mermaid` bug (as of v1.1.3): the `--o` and `--x` edge
// styles drop the target node from the output instead of rendering it with the
// appropriate end marker. Tracked upstream at
// https://github.com/lukilabs/beautiful-mermaid/issues/109 — once that ships,
// flip these back to plain `test(...)`.
test.failing('edge circle end (upstream bug)', renders, 'graph LR\n  A --o B', [
	'A',
	'B',
]);
test.failing('edge cross end (upstream bug)', renders, 'graph LR\n  A --x B', [
	'A',
	'B',
]);
test('edge pipe label', renders, 'graph LR\n  A -->|click| B', ['click']);
test('edge inline label', renders, 'graph LR\n  A -- click --> B', ['click']);

// -------- structures --------

test('chain of nodes', renders, 'graph LR\n  A --> B --> C --> D', [
	'A',
	'B',
	'C',
	'D',
]);
test('fan-out branch', renders, 'graph LR\n  A --> B\n  A --> C\n  A --> D', [
	'B',
	'C',
	'D',
]);
test('fan-in branch', renders, 'graph LR\n  A --> D\n  B --> D\n  C --> D', [
	'A',
	'B',
	'C',
	'D',
]);
test('cycle', renders, 'graph LR\n  A --> B\n  B --> A', ['A', 'B']);
test('self-loop', renders, 'graph LR\n  A --> A', ['A']);
test(
	'subgraph',
	renders,
	`graph LR
  subgraph s1[Group]
    A --> B
  end
  s1 --> C`,
	['Group', 'A', 'B', 'C'],
);

// -------- label edge cases --------

test(
	'quoted label with spaces and symbols',
	renders,
	'graph LR\n  A["Has spaces & symbols!"] --> B',
	['Has spaces'],
);
test('unicode label', renders, 'graph LR\n  A["日本語"] --> B', ['日本語']);

// -------- sequence diagrams --------

test(
	'sequence basic',
	renders,
	'sequenceDiagram\n  Alice->>Bob: hi\n  Bob-->>Alice: hello',
	['Alice', 'Bob', 'hi'],
);
test(
	'sequence with note',
	renders,
	`sequenceDiagram
  Alice->>Bob: hi
  Note right of Bob: a note
  Bob-->>Alice: hello`,
	['Alice', 'Bob', 'note'],
);
test(
	'sequence with alt',
	renders,
	`sequenceDiagram
  Alice->>Bob: hi
  alt is good
    Bob-->>Alice: yes
  else is bad
    Bob-->>Alice: no
  end`,
	['Alice', 'Bob', 'yes', 'no'],
);
test(
	'sequence with loop',
	renders,
	'sequenceDiagram\n  loop times\n    Alice->>Bob: ping\n  end',
	['Alice', 'Bob', 'ping'],
);
test(
	'sequence with autonumber',
	renders,
	'sequenceDiagram\n  autonumber\n  Alice->>Bob: hi',
	['Alice', 'Bob'],
);

// -------- state diagrams --------

test('state basic', renders, 'stateDiagram-v2\n[*] --> S1\nS1 --> [*]', ['S1']);
test(
	'state composite',
	renders,
	`stateDiagram-v2
[*] --> Active
state Active {
  [*] --> Running
  Running --> [*]
}`,
	['Active', 'Running'],
);
test(
	'state choice',
	renders,
	`stateDiagram-v2
state if_state <<choice>>
[*] --> if_state
if_state --> A : x=1
if_state --> B : x=2`,
	['A', 'B'],
);

// -------- class diagrams --------

test('class inheritance', renders, 'classDiagram\nAnimal <|-- Duck', [
	'Animal',
	'Duck',
]);
test('class composition', renders, 'classDiagram\nCar *-- Engine', [
	'Car',
	'Engine',
]);
test(
	'class with methods',
	renders,
	`classDiagram
class Animal {
  +int age
  +bark() void
}`,
	['Animal', 'age', 'bark'],
);

// -------- ER diagrams --------

test('er relationship', renders, 'erDiagram\nCUSTOMER ||--o{ ORDER : places', [
	'CUSTOMER',
	'ORDER',
]);
test(
	'er with attributes',
	renders,
	`erDiagram
CUSTOMER {
  string name
  int id
}`,
	['CUSTOMER', 'name'],
);

// -------- XY charts --------

test(
	'xy bar chart',
	renders,
	`xychart-beta
title "Test"
x-axis [Jan, Feb, Mar]
bar [5, 6, 7]`,
	['Jan', 'Feb', 'Mar'],
);
test(
	'xy line chart',
	renders,
	`xychart-beta
title "Test"
x-axis [Jan, Feb]
line [1, 2]`,
	['Jan', 'Feb'],
);

// -------- unsupported diagram types degrade gracefully --------

const unsupported = [
	['pie', 'pie title T\n"A" : 10\n"B" : 20'],
	['gantt', 'gantt\ntitle T\nsection A\nTask : 2024-01-01, 1d'],
	['journey', 'journey\n  title T\n  section A\n    Doing : 5: Me'],
	['mindmap', 'mindmap\n  root((mindmap))\n    Origins\n    Research'],
] as const;

for (const [name, code] of unsupported) {
	test(`unsupported ${name} diagram falls through to error path`, (t) => {
		const errors: Error[] = [];
		const {lastFrame} = render(
			<Mermaid
				code={code}
				onError={(error) => {
					errors.push(error);
				}}
			/>,
		);
		t.regex(lastFrame() ?? '', /Mermaid render error/);
		t.true(errors.length > 0);
	});
}
