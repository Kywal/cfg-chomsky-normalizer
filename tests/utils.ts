import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Reads a UTF-8 fixture from the tests/fixtures directory.
 * @param name - Fixture path relative to tests/fixtures.
 * @returns The fixture content.
 * @throws If the fixture cannot be read.
 */
export function readFixture(name: string): string {
  return readFileSync(join(__dirname, "fixtures", name), "utf8");
}
