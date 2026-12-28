import { defineConfig } from "eslint/config";
import react from "@eslint-react/eslint-plugin";
import reactHooks from "eslint-plugin-react-hooks";
import { configs as typescriptConfigs } from "typescript-eslint";
import prettier from "eslint-config-prettier/flat";
import globals from "globals";
import js from "@eslint/js";
import { flatConfigs as importConfigs } from "eslint-plugin-import-x";
import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript";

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
      importConfigs.recommended,
      typescriptConfigs.recommended,
      prettier
    ],
    plugins: {
      "@eslint-react": react,
      "react-hooks": reactHooks
    },
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.browser,
        ...globals.node
      }
    },
    settings: {
      "import-x/internal-regex": "^@/",
      "import-x/parsers": {
        "@typescript-eslint/parser": [".ts", ".tsx"]
      },
      "import-x/resolver-next": [
        createTypeScriptImportResolver({ project: "./tsconfig.json" })
      ]
    },
    rules: {
      ...reactHooks.configs.flat["recommended-latest"].rules,
      "react-hooks/set-state-in-effect": "off",
      "@eslint-react/dom-no-dangerously-set-innerhtml-with-children": "error",
      "@eslint-react/dom-no-find-dom-node": "error",
      "@eslint-react/dom-no-hydrate": "error",
      "@eslint-react/dom-no-render": "error",
      "@eslint-react/dom-no-render-return-value": "error",
      "@eslint-react/dom-no-unknown-property": "error",
      "@eslint-react/dom-no-unsafe-target-blank": "error",
      "@eslint-react/jsx-no-children-prop": "error",
      "@eslint-react/jsx-no-comment-textnodes": "error",
      "@eslint-react/no-component-will-mount": "error",
      "@eslint-react/no-component-will-receive-props": "error",
      "@eslint-react/no-component-will-update": "error",
      "@eslint-react/no-direct-mutation-state": "error",
      "@eslint-react/no-duplicate-key": "error",
      "@eslint-react/no-missing-component-display-name": "error",
      "@eslint-react/no-missing-key": "error",
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "JSXAttribute > JSXExpressionContainer > Literal[value=true]",
          message: "Omit the value for true props."
        },
        {
          selector: "JSXText[raw=/[>\"'}]/]",
          message: "Escape >, \", ' and } in JSX text."
        }
      ],
      "import-x/order": [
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
      "import-x/no-duplicates": "error",
      "import-x/no-restricted-paths": ["error", { zones: boundaries }],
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
      curly: ["error", "all"]
    }
  }
]);
