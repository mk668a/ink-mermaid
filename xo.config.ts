import {type FlatXoConfig} from 'xo';

const xoConfig: FlatXoConfig = [
	{
		react: true,
		prettier: true,
		semicolon: true,
		rules: {
			'react/react-in-jsx-scope': 'off',
			'react/jsx-uses-react': 'off',
			'react/jsx-no-useless-fragment': 'off',
			'react/boolean-prop-naming': 'off',
			'react/jsx-sort-props': 'off',
			'react/require-default-props': 'off',
			'react/jsx-curly-brace-presence': 'off',
			'unicorn/prevent-abbreviations': 'off',
		},
	},
	{
		files: ['test/**/*.{ts,tsx}', 'examples/**/*.{ts,tsx}'],
		rules: {
			'ava/prefer-t-regex': 'off',
			'import-x/no-unassigned-import': 'off',
			'require-unicode-regexp': 'off',
			'@typescript-eslint/no-confusing-void-expression': 'off',
			'@typescript-eslint/no-unsafe-call': 'off',
			'@typescript-eslint/no-unsafe-assignment': 'off',
			'@typescript-eslint/no-unsafe-argument': 'off',
			'@typescript-eslint/no-unsafe-return': 'off',
			'@typescript-eslint/no-unsafe-member-access': 'off',
		},
	},
];

export default xoConfig;
