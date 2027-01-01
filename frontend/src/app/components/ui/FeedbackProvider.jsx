import { useRef, useState } from "react";
import { Check, CalendarCheck, Info } from "lucide-react";
import { FeedbackContext } from "./feedback";
import { Button } from "./Button";

export function FeedbackProvider({ children }) {
  const dialog = useRef(null);
  const [notice, setNotice] = useState({});
  const show = (message, { title = "Tudo certo", confirm, info } = {}) =>
    new Promise((resolve) => {
      setNotice({ message, title, confirm, info, resolve });
      dialog.current.returnValue = "";
      dialog.current.showModal();
    });
  const Icon = notice.confirm ? CalendarCheck : notice.info ? Info : Check;
  return (
    <FeedbackContext.Provider value={show}>
      {children}
      <dialog
        ref={dialog}
        aria-labelledby="feedback-title"
        aria-describedby="feedback-body"
        className="feedback m-auto rounded-3xl bg-card text-foreground p-6 sm:p-8 shadow-2xl"
        onClose={(e) => notice.resolve(e.target.returnValue === "confirm")}
      >
        <div className="inline-flex rounded-full p-3 bg-primary/10 text-primary">
          <Icon />
        </div>
        <h2 id="feedback-title" className="mt-4 mb-2 text-xl font-bold">
          {notice.title}
        </h2>
        <div
          id="feedback-body"
          className="text-sm leading-6 text-muted-foreground whitespace-pre-line"
        >
          {notice.message}
        </div>
        <form
          method="dialog"
          className="mt-6 grid gap-3 sm:grid-flow-col sm:auto-cols-fr"
        >
          {notice.confirm && <Button value="back">Voltar e editar</Button>}
          <Button value="confirm">{notice.confirm || "Entendi"}</Button>
        </form>
      </dialog>
    </FeedbackContext.Provider>
  );
}
