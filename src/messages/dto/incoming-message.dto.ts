export interface IncomingMessageDto {
  chatId: string;
  senderName: string;
  text: string;
  timestamp: string;
  source: "avito";
  fingerprint: string;
}
