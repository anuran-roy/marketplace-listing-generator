"use client";

import * as React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useInView } from "react-intersection-observer";
import {
  Search,
  Key,
  FileText,
  Globe,
  Presentation,
  Video,
  Image as ImageIcon,
  AudioLines,
  Database,
  Eye,
  Heart,
  Check,
  Sparkles,
  Filter,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { SharedItem } from "@/lib/supabase";

const CONTENT_TYPE_ICONS: Record<string, React.ReactNode> = {
  document: <FileText className="h-4 w-4" />,
  website: <Globe className="h-4 w-4" />,
  slides: <Presentation className="h-4 w-4" />,
  video: <Video className="h-4 w-4" />,
  image: <ImageIcon className="h-4 w-4" />,
  audio: <AudioLines className="h-4 w-4" />,
  data: <Database className="h-4 w-4" />,
};

const FILTER_OPTIONS = [
  { value: "all", label: "All Types" },
  { value: "document", label: "Documents" },
  { value: "website", label: "Websites" },
  { value: "slides", label: "Slides" },
  { value: "video", label: "Videos" },
  { value: "image", label: "Images" },
  { value: "audio", label: "Audio" },
  { value: "data", label: "Data" },
];

interface SharedItemListProps {
  asFooter?: boolean;
}

export function SharedItemList({ asFooter = true }: SharedItemListProps) {
  const [items, setItems] = React.useState<SharedItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const [filter, setFilter] = React.useState("all");
  const [search, setSearch] = React.useState("");
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [hasMore, setHasMore] = React.useState(true);
  const [showInfinite, setShowInfinite] = React.useState(false);
  const [offset, setOffset] = React.useState(0);

  const ITEMS_PER_PAGE = asFooter ? 6 : 12;

  const { ref, inView } = useInView({
    threshold: 0,
    skip: !showInfinite || !hasMore || loadingMore,
  });

  const fetchItems = React.useCallback(async (currentOffset: number, isInitial: boolean = false) => {
    if (isInitial) setLoading(true);
    else setLoadingMore(true);

    try {
      const params = new URLSearchParams({
        limit: ITEMS_PER_PAGE.toString(),
        offset: currentOffset.toString(),
      });
      if (!asFooter) {
        if (filter !== "all") params.set("type", filter);
        if (search) params.set("search", search);
      }

      const res = await fetch(`/api/items?${params}`);
      const data = await res.json();
      
      if (Array.isArray(data)) {
        if (isInitial) {
          setItems(data);
        } else {
          setItems((prev) => [...prev, ...data]);
        }
        setHasMore(data.length === ITEMS_PER_PAGE);
      }
    } catch (error) {
      console.error("Error fetching items:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [filter, search, asFooter, ITEMS_PER_PAGE]);

  React.useEffect(() => {
    setOffset(0);
    setShowInfinite(false);
    fetchItems(0, true);
  }, [filter, search, fetchItems]);

  React.useEffect(() => {
    if (inView && showInfinite && hasMore && !loadingMore) {
      const nextOffset = offset + ITEMS_PER_PAGE;
      setOffset(nextOffset);
      fetchItems(nextOffset);
    }
  }, [inView, showInfinite, hasMore, loadingMore, offset, fetchItems, ITEMS_PER_PAGE]);

  const copyMagicKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const displayedItems = asFooter ? items.slice(0, 6) : items;

  return (
    <div className="space-y-8">
      {!asFooter && (
        <div className="flex flex-col sm:flex-row gap-4 max-w-xl mx-auto mb-12">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-foreground/30" />
            <Input
              placeholder="Search shared items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-12 pl-12 pr-4 rounded-2xl bg-foreground/5 border-foreground/10 text-foreground placeholder:text-foreground/30 focus:border-primary/50 focus:ring-primary/20"
            />
          </div>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-full sm:w-40 h-12 rounded-2xl bg-foreground/5 border-foreground/10 text-foreground">
              <Filter className="h-4 w-4 mr-2 text-foreground/50" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card border-border">
              {FILTER_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {loading && items.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-80 rounded-3xl bg-foreground/5 animate-pulse" />
          ))}
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {displayedItems.map((item, idx) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: (idx % 12) * 0.05 }}
              >
                <Card className="group relative overflow-hidden rounded-3xl bg-card border-border hover:border-primary/50 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/5">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    {item.thumbnail_url && (
                      <Image
                        src={item.thumbnail_url}
                        alt={item.title}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />

                    <div className="absolute top-4 left-4 flex items-center gap-2">
                      <Badge variant="secondary" className="rounded-full px-3 py-1 text-xs font-medium bg-background/80 backdrop-blur-sm">
                        {CONTENT_TYPE_ICONS[item.content_type]}
                        <span className="ml-1.5 capitalize">{item.content_type}</span>
                      </Badge>
                      {item.is_featured && (
                        <Badge className="bg-primary text-primary-foreground border-none rounded-full px-3 py-1 text-xs font-medium">
                          <Sparkles className="h-3 w-3 mr-1" />
                          Featured
                        </Badge>
                      )}
                    </div>

                    <button
                      onClick={() => copyMagicKey(item.magic_key)}
                      className="absolute top-4 right-4 h-9 px-3 rounded-full bg-background/80 backdrop-blur-sm border border-border text-xs font-mono text-foreground/70 hover:text-foreground hover:bg-background transition-all flex items-center gap-2 opacity-0 group-hover:opacity-100"
                    >
                      {copiedKey === item.magic_key ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-500" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Key className="h-3 w-3" />
                          {item.magic_key}
                        </>
                      )}
                    </button>
                  </div>

                  <CardContent className="p-5 space-y-4">
                    <div className="space-y-2">
                      <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors line-clamp-1">
                        {item.title}
                      </h3>
                      <p className="text-sm text-foreground/50 line-clamp-2">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8 ring-2 ring-border">
                          <AvatarImage src={item.author_avatar || undefined} />
                          <AvatarFallback className="bg-foreground/5 text-foreground/60 text-xs">
                            {item.author_name.split(" ").map((n) => n[0]).join("")}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-foreground/60">{item.author_name}</span>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-foreground/40">
                        <span className="flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5" />
                          {item.views_count.toLocaleString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Heart className="h-3.5 w-3.5" />
                          {item.likes_count.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {!asFooter && hasMore && (
        <div className="flex justify-center pt-8 pb-12">
          {!showInfinite ? (
            <Button
              variant="outline"
              size="lg"
              onClick={() => setShowInfinite(true)}
              className="rounded-full px-8 border-primary/20 hover:border-primary hover:bg-primary/5 text-primary"
            >
              Find more
            </Button>
          ) : (
            <div ref={ref} className="flex items-center gap-2 text-foreground/50">
              {loadingMore && (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Loading more...</span>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {asFooter && (
        <div className="flex justify-center pt-8">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
            Visit Community Marketplace <ExternalLink className="h-4 w-4" />
          </Link>
        </div>
      )}

      <div className="flex justify-center pt-12 border-t border-border">
        <a 
          href="https://getalchemystai.com" 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-2 grayscale hover:grayscale-0 transition-all opacity-50 hover:opacity-100"
        >
          <span className="text-xs font-semibold tracking-widest uppercase text-foreground/40">Powered by</span>
          <span className="font-bold text-lg text-foreground">Alchemyst AI</span>
        </a>
      </div>
    </div>
  );
}

import Link from "next/link";
