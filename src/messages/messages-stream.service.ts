import { Injectable } from "@nestjs/common";
import { Subject } from "rxjs";
import { IncomingMessageDto } from "./dto/incoming-message.dto";

@Injectable()
export class MessagesStreamService {
  private readonly stream = new Subject<IncomingMessageDto>();
  private readonly seenFingerprints = new Set<string>();

  readonly messages$ = this.stream.asObservable();

  publish(message: IncomingMessageDto): void {
    if (this.seenFingerprints.has(message.fingerprint)) {
      return;
    }

    this.seenFingerprints.add(message.fingerprint);
    if (this.seenFingerprints.size > 5000) {
      const [first] = this.seenFingerprints;
      if (first) {
        this.seenFingerprints.delete(first);
      }
    }

    this.stream.next(message);
  }
}
