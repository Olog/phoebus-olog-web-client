import { defineConfig } from "eslint/config";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import typescriptEslint from "typescript-eslint";
import prettier from "eslint-config-prettier/flat";
import globals from "globals";
import js from "@eslint/js";
import importPlugin from "eslint-plugin-import";

const features = ["auth", "logs", "log-editor", "search"];
const shared = ["components", "hooks", "lib", "utils", "config", "testing"];

// Imports flow one way: shared -> features -> app
const boundaries = [
  ...features.map((feature) => ({
    target: `./src/features/${feature}`,
    from: "./src/features",
    except: [`./${feature}`]
  })),
  { target: "./src/features", from: "./src/app" },
  ...shared.map((dir) => ({
    target: `./src/${dir}`,
    from: ["./src/features", "./src/app"]
  }))
];

export default defineConfig([
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    extends: [
      js.configs.recommended,
      react.configs.flat.recommended,
      react.configs.flat["jsx-runtime"],
      reactHooks.configs["recommended-latest"],
      importPlugin.flatConfigs.recommended,
      typescriptEslint.configs.recommended,
      prettier
    ],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.browser,
        ...globals.node
      }
    },
    settings: {
      "import/internal-regex": "^@/",
      "import/parsers": {
        "@typescript-eslint/parser": [".ts", ".tsx"]
      },
      "import/resolver": {
        alias: {
          map: [["@", "./src"]],
          extensions: [".ts", ".tsx", ".js", ".jsx"]
        }
      },
      typescript: {
        alwaysTryTypes: true,
        project: "./tsconfig.json"
      }
    },
    rules: {
      "react/prop-types": "off",
      "import/order": [
        "error",
        {
          groups: [
            "external",
            "index",
            "sibling",
            "parent",
            "internal",
            "builtin",
            "object",
            "type"
          ]
        }
      ],
      "import/no-duplicates": "error",
      "import/no-restricted-paths": ["error", { zones: boundaries }],
      "no-console": [
        "error",
        {
          allow: ["warn", "error", "info", "debug"]
        }
      ],
      "no-nested-ternary": "error",
      "no-unused-expressions": "error",
      "operator-assignment": ["error", "always"],
      yoda: "error",
      "react/jsx-boolean-value": "error",
      curly: ["error", "all"]
    }
  }
]);
