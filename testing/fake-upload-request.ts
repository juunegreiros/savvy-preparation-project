/** An upload with no network. The test says how much was sent, and what the server answers. */
export class FakeUploadRequest {
  /** The uploads that were sent, oldest first. */
  static sent: FakeUploadRequest[] = [];

  upload: { onprogress?: (event: { loaded: number; total: number }) => void } = {};
  timeout = 0;
  status = 0;
  responseText = "";
  url = "";
  body: FormData | null = null;
  onload?: () => void;
  onerror?: () => void;

  open(_method: string, url: string): void {
    this.url = url;
  }

  send(body: FormData): void {
    this.body = body;
    FakeUploadRequest.sent.push(this);
  }

  /** Says that this part of the file was sent, from 0 to 1. */
  progress(sentPart: number): void {
    this.upload.onprogress?.({ loaded: sentPart * 100, total: 100 });
  }

  answer(status: number, body: unknown): void {
    this.status = status;
    this.responseText = JSON.stringify(body);
    this.onload?.();
  }

  loseConnection(): void {
    this.onerror?.();
  }
}
