const path = require('path');
const fs = require('fs');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');

/** Directory that contains this `webpack.config.js` (stable even if shell cwd is wrong). */
const ROOT = path.resolve(__dirname);

const entryTs = path.join(ROOT, 'src', 'index.ts');
if (!fs.existsSync(entryTs)) {
	throw new Error(
		`[webpack] Expected entry at ${entryTs}. Open and run the project from the folder that contains this webpack.config.js (e.g. ar-prototype), then stop any old dev server and run "npm run dev" again.`
	);
}

const faviconSrc = path.join(ROOT, 'src', 'favicon.png');

module.exports = {
	context: ROOT,
	entry: entryTs,
	output: {
		path: path.join(ROOT, 'dist'),
		filename: 'index.js',
		publicPath: '/',
	},
	// Avoid filesystem cache retaining absolute paths after folder renames / moves
	cache: false,
	resolve: {
		alias: {
			three: path.join(ROOT, 'node_modules', 'three'),
		},
		extensions: ['.js', '.ts', '.wasm'],
	},
	plugins: [
		new HtmlWebpackPlugin({
			// Favicon is copied to /favicon.png (see CopyWebpackPlugin) and linked in index.html
			// so HtmlWebpackPlugin never reads the file (avoids stale compiler.context paths).
			template: path.join(ROOT, 'src', 'index.html'),
			filename: 'index.html',
		}),
		new CopyWebpackPlugin({
			patterns: [
				{ from: path.join(ROOT, 'src', 'assets', 'models', 'avocado'), to: 'avocado' },
				...(fs.existsSync(faviconSrc)
					? [{ from: faviconSrc, to: 'favicon.png' }]
					: []),
			],
		}),
	],
	devServer: {
		static: path.join(ROOT, 'dist'),
		host: '0.0.0.0',
		server: 'https',
	},
	module: {
		rules: [
			{ test: /\.ts?$/, loader: 'ts-loader', exclude: /node_modules/ },
			{
				test: /\.css$/i,
				use: ['style-loader', 'css-loader'],
			},
		],
	},
};
