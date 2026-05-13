import {useMemo, type ReactNode} from 'react';
import {Text} from 'ink';
import {renderMermaidASCII} from 'beautiful-mermaid';

type RenderOptions = Parameters<typeof renderMermaidASCII>[1];

export type MermaidProps = {
	/** Mermaid source code. */
	readonly code: string;
	/** Render with plain ASCII characters instead of Unicode box-drawing. */
	readonly useAscii?: boolean;
	/** Extra options forwarded to `beautiful-mermaid`. Merged after `useAscii`. */
	readonly options?: RenderOptions;
	/** Render this when the Mermaid source fails to parse. Defaults to the error message. */
	readonly fallback?: (error: Error) => ReactNode;
	/** Called when the Mermaid source fails to parse. */
	readonly onError?: (error: Error) => void;
};

export function Mermaid({
	code,
	useAscii,
	options,
	fallback,
	onError,
}: MermaidProps) {
	const result = useMemo<
		{ok: true; output: string} | {ok: false; error: Error}
	>(() => {
		try {
			const output = renderMermaidASCII(code, {
				...(useAscii === undefined ? {} : {useAscii}),
				...options,
			});
			return {ok: true, output};
		} catch (error) {
			return {
				ok: false,
				error: error instanceof Error ? error : new Error(String(error)),
			};
		}
	}, [code, useAscii, options]);

	if (!result.ok) {
		onError?.(result.error);
		if (fallback) {
			const node = fallback(result.error);
			return typeof node === 'string' ? <Text>{node}</Text> : <>{node}</>;
		}

		return (
			<Text color="red">Mermaid render error: {result.error.message}</Text>
		);
	}

	return <Text>{result.output}</Text>;
}

export default Mermaid;
