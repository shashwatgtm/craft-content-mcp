import type { Node } from './chain-inputs.js';
export declare function isMissing(value: unknown): boolean;
export declare function missingInput(path: string, instruction?: string): string;
export declare function requiredInputMessages(value: unknown, schema: Node, path?: string): string[];
//# sourceMappingURL=missing-input.d.ts.map