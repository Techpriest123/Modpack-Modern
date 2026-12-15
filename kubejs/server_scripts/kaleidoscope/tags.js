// priority: 0
"use strict";

ServerEvents.tags('item', event => {
  event.get('forge:tools/knives').getObjectIds().forEach(id => {
    event.add('kaleidoscope_cookery:kitchen_knife', id)
  })
})
