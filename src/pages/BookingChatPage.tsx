import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { messagesApi, sendMessageApi } from "../api/messages";
import type { Message } from "../api/types";
import { useAuth } from "../state/auth/useAuth";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";
import { Input } from "../components/ui/Input";
import toast from "react-hot-toast";
import { ApiError, mapApiStatusToUserMessage } from "../api/errors";

export function BookingChatPage() {
  const { token } = useAuth();
  const { id } = useParams();
  const [items, setItems] = useState<Message[] | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!token) return;
    setLoading(true);
    try {
      if (!id) return;
      const data = await messagesApi(token, id);
      setItems(data);
    } catch (e) {
      const err = e as ApiError;
      toast.error(mapApiStatusToUserMessage(err.status, err.message));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [token]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight">Chat</h1>
        <Link to="/trips">
          <Button>Volver</Button>
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <div>
          <div className="space-y-3">
            {(items || []).map((b) => {
              return (
                <Card key={b._id} className="p-4">
                  <h1>Hi</h1>
                </Card>
              );
            })}
            {items?.length === 0 ? <div className="text-neutral-700 p-4 bg-slate-200 rounded-2xl mb-2">No hay messages en esta reserva</div> : null}
          </div>
          <div className="send-message">
            <Card>
              <div className="flex flex-col justify-between gap-2 p-4">
                <Input/>
                <div className="flex justify-left">
                  <Button>Enviar</Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}