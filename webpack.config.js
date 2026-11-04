const path = require("node:path");
module.exports = {
	mode: "development",  
	entry: "./src/index.js",  
	output: {    
		filename: "bundle.js",    
		path: path.resolve(__dirname, "dist"),    
		clean: true,  
	},  
	devServer: {    
		static: "./",    
		port: 8080,  
	},
};