import pluginReactHooks from "eslint-plugin-react-hooks";
import { config as baseConfig } from "./base.js";

/**
 * ESLint config for React packages: the base rules plus the Rules of Hooks.
 *
 * @type {import("eslint").Linter.Config[]}
 */
export const config = [...baseConfig, pluginReactHooks.configs.flat.recommended];
