import React from 'react'

interface ListItem {
  title?: string
  content: string
}

interface ListProps {
  items: ListItem[]
  title?: string
}

const List: React.FC<ListProps> = ({ items, title }) => {
  return (
    <div className="mb-4">
      {title && <h4 className="text-sm font-semibold text-gray-700 mb-2">{title}</h4>}
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className="flex items-start gap-2">
            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-semibold mt-0.5">
              {index + 1}
            </span>
            <div>
              {item.title && <div className="font-medium text-gray-900">{item.title}</div>}
              <div className="text-sm text-gray-600">{item.content}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default List