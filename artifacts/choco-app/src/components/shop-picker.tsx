import { useState, useRef, useEffect } from "react";
import { MapPin, X, Loader2 } from "lucide-react";
import {
  usePlacesAutocomplete,
  useGetPlaceDetails,
  useCreateStore,
  getPlacesAutocompleteQueryKey,
  getGetPlaceDetailsQueryKey,
} from "@workspace/api-client-react";

interface StoreData {
  placeId: string;
  name: string;
  address?: string;
  lat?: number;
  lng?: number;
}

interface ShopPickerProps {
  value: StoreData | null;
  onChange: (store: StoreData | null) => void;
  onStoreReady?: () => void;
}

export function ShopPicker({ value, onChange, onStoreReady }: ShopPickerProps) {
  const [input, setInput] = useState(value?.name || "");
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const createStoreMutation = useCreateStore();

  const shouldSearch = input.length >= 2 && showDropdown && !selectedPlaceId;
  const { data: predictions, isFetching: isSearching } = usePlacesAutocomplete(
    { input },
    { query: { queryKey: getPlacesAutocompleteQueryKey({ input }), enabled: shouldSearch } }
  );

  const { data: placeDetail } = useGetPlaceDetails(
    selectedPlaceId || "",
    { query: { queryKey: getGetPlaceDetailsQueryKey(selectedPlaceId || ""), enabled: !!selectedPlaceId } }
  );

  useEffect(() => {
    if (placeDetail && selectedPlaceId) {
      const store: StoreData = {
        placeId: placeDetail.placeId,
        name: placeDetail.name,
        address: placeDetail.address ?? undefined,
        lat: placeDetail.lat ?? undefined,
        lng: placeDetail.lng ?? undefined,
      };
      createStoreMutation.mutate(
        {
          data: {
            placeId: store.placeId,
            name: store.name,
            address: store.address,
            lat: store.lat,
            lng: store.lng,
          },
        },
        {
          onSuccess: () => onStoreReady?.(),
          onError: () => {
            onChange(null);
            setInput("");
          },
        }
      );
      onChange(store);
      setInput(placeDetail.name);
      setSelectedPlaceId(null);
      setShowDropdown(false);
    }
  }, [placeDetail, selectedPlaceId]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (placeId: string, name: string) => {
    setInput(name);
    setSelectedPlaceId(placeId);
  };

  const handleClear = () => {
    setInput("");
    onChange(null);
    setShowDropdown(false);
    setSelectedPlaceId(null);
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setShowDropdown(true);
            if (value) onChange(null);
          }}
          onFocus={() => setShowDropdown(true)}
          placeholder="店名を入力..."
          className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-card border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
        />
        {(input || value) && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {value && (
        <div className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground">
          <MapPin className="w-3 h-3 text-primary" />
          <span className="font-medium text-primary">{value.name}</span>
          {value.address && (
            <span className="text-[10px] opacity-60">{value.address}</span>
          )}
          {createStoreMutation.isPending && (
            <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />
          )}
        </div>
      )}
      {createStoreMutation.isError && (
        <p className="mt-1.5 text-xs text-destructive">店舗の登録に失敗しました。もう一度お試しください。</p>
      )}

      {showDropdown && input.length >= 2 && !selectedPlaceId && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg overflow-hidden max-h-60 overflow-y-auto">
          {isSearching && (
            <div className="p-3 flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" /> 検索中...
            </div>
          )}
          {predictions && predictions.length > 0 ? (
            predictions.map((p) => (
              <button
                key={p.placeId}
                className="w-full text-left px-4 py-3 hover:bg-primary/5 border-b border-border last:border-b-0 transition-colors"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(p.placeId, p.name);
                }}
              >
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{p.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{p.address}</p>
                  </div>
                </div>
              </button>
            ))
          ) : !isSearching && predictions && predictions.length === 0 ? (
            <div className="p-3">
              <p className="text-sm text-muted-foreground text-center mb-2">候補が見つかりません</p>
              <button
                className="w-full text-left px-4 py-3 hover:bg-primary/5 rounded-lg transition-colors"
                onMouseDown={(e) => {
                  e.preventDefault();
                  const manualStore: StoreData = {
                    placeId: `manual_${Date.now()}`,
                    name: input,
                  };
                  createStoreMutation.mutate(
                    {
                      data: {
                        placeId: manualStore.placeId,
                        name: manualStore.name,
                      },
                    },
                    {
                      onSuccess: () => onStoreReady?.(),
                      onError: () => {
                        onChange(null);
                      },
                    }
                  );
                  onChange(manualStore);
                  setShowDropdown(false);
                }}
              >
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                  <p className="text-sm text-foreground">「{input}」をそのまま登録する</p>
                </div>
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
