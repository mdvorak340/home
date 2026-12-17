import { canvas, on, button, div } from 'ellipsi'

let numCanvases = 0

const relativePosition = (event, Element) => {
    const left = (E) => !E ? 0 : E.offsetLeft + left(E.offsetParent)
    const top = (E) => !E ? 0 : E.offsetTop + top(E.offsetParent)

    const [ xRatio, yRatio ] = Element instanceof HTMLCanvasElement
        ? [
              Element.style.width.replace("px", "") / Element.width,
              Element.style.height.replace("px", "") / Element.height
          ]
        : [ 1, 1 ]

    return [
      (event.pageX - left(Element)) / xRatio,
      (event.pageY - top(Element)) / yRatio,
    ]
}

export default function DrawingCanvas(width, height) {
    const canvasID = 'canvas-' + numCanvases++
    const aspectRatio = width / height

    let isDrawing = false
    let context = null
    let canvasMemory = []

    const storeCanvas = () => {
        localStorage.setItem(canvasID, canvasMemory.join(' '))
    }

    const act = (type, args) => {
        switch (true) {
            case type === 'M' && args.length === 2:
                context.moveTo(...args)
                canvasMemory.push('M' + args.join(','))
                break
            case type === 'L' && args.length === 2:
                context.lineTo(...args)
                context.stroke()
                canvasMemory.push('L' + args.join(','))
                break
            default:
                console.warn('INVALID COMMAND : ', type, args)
        }
    }

    const DrawingCanvas = canvas(
        { width: width, height: height },
        on('pointerdown', (event) => {
            isDrawing = true
            context.beginPath()
            act('M', relativePosition(event, DrawingCanvas))
        }),
        on('pointermove', (event) => {
            if (isDrawing) {
                act('L', relativePosition(event, DrawingCanvas))
            }
        }),
        on('pointerenter', (event) => {
            if (isDrawing) {
                act('M', relativePosition(event, DrawingCanvas))
            }
        }),
    )

    context = DrawingCanvas.getContext('2d')

    const DrawingCanvasContainer = div(
        { class: 'drawing-canvas-container' },
        DrawingCanvas,
    )

    new ResizeObserver((entities) => {
        for (const entity of entities) {
            let { width: newWidth, height: newHeight } = entity.contentRect
            if (!newWidth || !newHeight) {
              return
            }
            DrawingCanvas.style.width = (newWidth - 2) + "px"
            DrawingCanvas.style.height = (newHeight - 2) + "px"
            return;
        }
    }).observe(DrawingCanvasContainer)

    document.addEventListener('pointerup', () => {
        if (isDrawing) {
            isDrawing = false
            storeCanvas()
        }
    })

    new ResizeObserver((entities, self) => {
        for (const entity of entities) {
          if (entity.contentRect.width > 0) {
              // Recreate previous canvas, if any is stored
              localStorage.getItem(canvasID)?.split(' ').forEach((command) => {
                  if (command) {
                      const type = command[0]
                      const args = command.slice(1).split(',')
                      act(type, args)
                  }
              })
              self.disconnect();
              return;
          }
        }
    }).observe(DrawingCanvas)

    const ClearCanvasButton = button(
        'Clear canvas',
        on('click', () => {
            context.clearRect(0, 0, DrawingCanvas.width, DrawingCanvas.height)
            canvasMemory = []
            storeCanvas()
        }),
    )

    return div({ class: 'drawing-canvas' },
        DrawingCanvasContainer,
        ClearCanvasButton,
    )
}
