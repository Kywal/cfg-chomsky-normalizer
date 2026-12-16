import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { Grammar } from "../grammar/model/Grammar";

/** Writes the intermediate grammars for one execution to a uniquely named log. */
export class Logger {
  private static readonly instance = new Logger();
  private path: string | undefined;
  private index = 0;

  private constructor() {}

  /** Returns the shared logger. */
  static getInstance(): Logger {
    return Logger.instance;
  }

  /** Creates a new log without overwriting an existing execution.
   * @param inputPath - Path whose filename identifies the input grammar.
   * @throws If the output directory or log cannot be created.
   */
  initialize(inputPath: string): void {
    this.path = undefined;
    this.index = 0;
    const directory = join(process.cwd(), "output");
    const filename = basename(inputPath);
    const name = basename(filename, extname(filename));
    mkdirSync(directory, { recursive: true });

    for (let number = 1; ; number++) {
      const path = join(directory, `${String(number).padStart(2, "0")}-${name}.log`);

      try {
        writeFileSync(path, "", { flag: "wx" });
        this.path = path;
        break;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      }
    }
  }

  /** Appends a labeled, validated grammar to the current log.
   * @param stage - Description of the completed stage.
   * @param grammar - Grammar to record.
   * @throws If the logger has not been initialized or writing fails.
   */
  logGrammar(stage: string, grammar: Grammar): void {
    if (this.path === undefined)
      throw new Error("Logger has not been initialized.");

    const index = String(this.index + 1).padStart(2, "0");
    appendFileSync(
        this.path,
        `========== ${index} — ${stage} ==========\n${grammar.print()}\n`,
        "utf8"
    );
    this.index++;
  }
}
