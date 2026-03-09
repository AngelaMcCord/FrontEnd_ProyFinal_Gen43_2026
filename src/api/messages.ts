import { apiFetch } from "./client";
import type { Message } from "./types";

export async function messagesApi(token: string, bookingId: string) {
    return apiFetch<Message[]>(`/bookings/${bookingId}/messages`, {method: "GET", token});
}

export async function sendMessageApi(token: string, bookingId: string, content: string) {
    return apiFetch<Message>(`/bookings/${bookingId}/messages`, {method: "POST", body: {content}, token});
}