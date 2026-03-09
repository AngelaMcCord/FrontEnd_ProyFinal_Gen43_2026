import { apiFetch } from "./client";
import type { Message } from "./types";

export async function messagesApi(token: string, bookingId: string) {
    return apiFetch<Message[]>(`/api/v1/messages/booking/${bookingId}`, {method: "GET", token});
}

export async function sendMessageApi(token: string, bookingId: string, message: string) {
    return apiFetch<Message>(`/api/v1/messages/booking/${bookingId}`, {method: "POST", body: {message}, token});
}