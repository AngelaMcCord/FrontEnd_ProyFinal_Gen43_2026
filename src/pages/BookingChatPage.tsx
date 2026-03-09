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
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const schema = z.object({
  message: z.string().min(1, "Mensaje requerido"),
});

type Form = z.infer<typeof schema>;

export function BookingChatPage() {
  const { token, user } = useAuth();
  const { id } = useParams();
  const [items, setItems] = useState<Message[] | null>(null);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<Form>({
    resolver: zodResolver(schema),
    mode: "onTouched",
  });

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

  const onSubmit = async (values: Form) =>{
    if (!token) {
      toast.error("Debes iniciar sesión");
      return;
    }

    try {
      if (!id) return;
      await sendMessageApi(token, id, values.message);
      load();
      reset();
    } catch (e) {
      const err = e as ApiError;
      toast.error(
        mapApiStatusToUserMessage(err.status, err.message)
      );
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
            {
              items?.length !== 0 ?
              <Card>
                {(items || []).map((m) => {
                  return (
                    <div key={m._id} className="p-4">
                      {
                        m.senderId === user?._id ?
                        <div className="flex w-full justify-end">
                          <div className="bg-rose-300 p-2 rounded-2xl">
                            {m.message}
                            <p className="text-gray-600/50 text-xs">{m.createdAt}</p>
                          </div>
                        </div> :
                        <div className="flex w-full justify-start">
                          <div className="bg-rose-100 p-2 rounded-2xl">
                            {m.message}
                            <p className="text-gray-600/50 text-xs">{m.createdAt}</p>
                          </div>
                        </div>
                      }
                    </div>
                  );
                })}
              </Card> : null
            }
            {items?.length === 0 ? <div className="text-neutral-700 p-4 bg-slate-200 rounded-2xl mb-2">No hay messages en esta reserva</div> : null}
          </div>
          <div className="send-message">
            <Card>
              <div className="flex flex-col justify-between gap-2 p-4">
                <form
                  onSubmit={handleSubmit(onSubmit)}
                >
                  <Input
                    placeholder="Mensaje"
                    {...register("message")}
                    error={errors.message?.message}
                  />
                  <div className="flex justify-left">
                    <Button
                      type="submit"
                      loading={isSubmitting}
                    >
                      Enviar
                    </Button>
                  </div>
                </form>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
