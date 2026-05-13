import React from 'react';
import {render, Box, Text} from 'ink';
import {Mermaid} from '../src/index.js';

const flowchart = `graph LR
  A[Start] --> B{Decision}
  B -->|Yes| C[Action 1]
  B -->|No| D[Action 2]
  C --> E[End]
  D --> E`;

const sequence = `sequenceDiagram
  Alice->>Bob: Hello
  Bob-->>Alice: Hi`;

function App() {
	return (
		<Box flexDirection="column" rowGap={1}>
			<Box flexDirection="column">
				<Text bold>Flowchart (Unicode)</Text>
				<Mermaid code={flowchart} />
			</Box>
			<Box flexDirection="column">
				<Text bold>Flowchart (ASCII fallback)</Text>
				<Mermaid code={flowchart} useAscii />
			</Box>
			<Box flexDirection="column">
				<Text bold>Sequence diagram</Text>
				<Mermaid code={sequence} />
			</Box>
		</Box>
	);
}

render(<App />);
