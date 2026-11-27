import React, { createContext, useContext, useEffect, useState } from "react";
import defaultContent from "../../../content/site-content.json";
import { mergeContent } from "@/lib/mergeContent";

export type SiteContent = typeof defaultContent;

interface CmsContextValue {
  content: SiteContent;
  loading: boolean;
}

const CmsContext = createContext<CmsContextValue>({
  content: defaultContent,
  loading: false,
});

export function CmsProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<SiteContent>(defaultContent);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/content")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        // 204: nothing saved in the admin yet, the built-in copy stands
        return res.status === 204 ? null : res.json();
      })
      .then((data: unknown) => {
        // The admin's saved copy wins; the built-in copy fills any key the
        // saved one does not have yet (a section added after the last save).
        if (!cancelled && data) setContent(mergeContent(defaultContent, data));
      })
      .catch(() => {
        // 404 until the admin first saves: the built-in copy is the content.
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <CmsContext.Provider value={{ content, loading }}>
      {children}
    </CmsContext.Provider>
  );
}

export function useCms() {
  return useContext(CmsContext);
}
