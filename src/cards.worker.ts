import {deck} from './cards'
self.onmessage=({data})=>self.postMessage(deck(data))
