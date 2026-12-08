/** A data or edit error. The process exits non-zero and writes nothing. */
export class DataError extends Error {
  readonly details: string[];

  constructor(details: string[]) {
    super(details.join("\n"));
    this.name = "DataError";
    this.details = details;
  }
}
