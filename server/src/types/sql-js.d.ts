declare module 'sql.js' {
  export default function initSqlJs(options?: {
    locateFile?: (file: string) => string;
  }): Promise<SqlJs>;

  export interface SqlJs {
    Database: new (buffer?: Uint8Array | null) => Database;
  }

  export interface Database {
    exec(sql: string): void;
    prepare(sql: string): Statement;
    close(): void;
    export(): Uint8Array;
  }

  export interface Statement {
    bind(...params: unknown[]): Statement;
    run(...params: unknown[]): Statement;
    step(): boolean;
    get(...params: unknown[]): unknown;
    all(...params: unknown[]): unknown[];
    free(): void;
    readonly lastInsertRowid: number;
    readonly changes: number;
  }
}
