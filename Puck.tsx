// Botón flotante: mientras el panel está oculto, un círculo pequeño abajo a la
// derecha (por encima de todo) lo vuelve a abrir. Como el «puck» del Maka de
// Electron. Se arrastra por su borde y se queda donde lo dejes.
import { Text, View } from "nsh";
import { Button } from "nsh/base";
import { displays, Window, type WindowRef } from "nsh/desktop";

/** Lado de la ventana: el botón y un margen para su sombra y para arrastrar. */
export const PUCK_WINDOW = 68;
const PUCK = 52;
const MARGIN = 20;

export function openPuck(props: { onOpen: () => void; listening: () => boolean; shots: () => number }): WindowRef {
  const primary = displays().find((d) => d.primary) ?? displays()[0];
  const area = primary?.visibleBounds;
  const position = area
    ? {
        x: area.origin.x + area.size.width - PUCK_WINDOW - MARGIN,
        y: area.origin.y + area.size.height - PUCK_WINDOW - MARGIN,
      }
    : "center";
  return Window.open(() => <Puck {...props} />, {
    id: "puck",
    // `popup`: en las pruebas en Windows, con `overlay` no se dejaba arrastrar.
    kind: "popup",
    closeOnBlur: false,
    closeOnEscape: false,
    title: "Maka Tutor",
    defaultSize: { width: PUCK_WINDOW, height: PUCK_WINDOW },
    defaultPosition: position,
    restoreBounds: true,
    frame: "none",
    transparent: true,
    shadow: false,
    taskbar: false,
    level: "floating",
    workspaces: "all",
    pointerEvents: "auto",
    activate: false,
  });
}

export function Puck(props: { onOpen: () => void; listening: () => boolean; shots: () => number }) {
  return (
    // El borde arrastra la ventana y el botón la abre. El fondo casi invisible
    // hace que el borde reciba el clic en vez de dejarlo pasar.
    <View desktop={{ windowDrag: true }} class="flex-1 items-center justify-center rounded-full" style={{ backgroundColor: "rgb(0 0 0 / 0.02)" }}>
      <Button
        onPress={props.onOpen}
        accessibilityLabel={props.listening() ? "Abrir Maka Tutor · escuchando la reunión" : "Abrir Maka Tutor"}
        tooltip="Abrir Maka Tutor · Ctrl+Shift+Espacio captura"
        class="items-center justify-center rounded-full border border-white/15 transition-transform duration-150 hover:scale-105 active:scale-95"
        style={{
          width: PUCK,
          height: PUCK,
          backgroundColor: "rgb(28 28 32 / 0.94)",
          boxShadow: "0 6px 16px rgb(0 0 0 / 0.45), inset 0 1px 0 rgb(255 255 255 / 0.18)",
        }}
      >
        <Text class="text-[22px] text-white">✦</Text>
      </Button>
      {/* Escuchando una reunión: punto rojo arriba a la derecha. */}
      {props.listening() ? (
        <View class="absolute top-[6px] right-[6px] size-3 rounded-full border-2 border-[#1C1C20] bg-[#FF453A]" />
      ) : props.shots() > 0 ? (
        // Capturas esperando pregunta: su número, en azul.
        <View class="absolute top-[4px] right-[4px] min-w-[18px] items-center rounded-full border-2 border-[#1C1C20] bg-[#0A84FF] px-1">
          <Text class="text-[10px] font-bold text-white">{String(props.shots())}</Text>
        </View>
      ) : null}
    </View>
  );
}
