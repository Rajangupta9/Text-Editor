import React, { useState } from 'react'
import { SortableList } from './SortableList';
import { SortableItem } from './SortableItem';

const Sortable = () => {
    const INITIAL_ITEMS = [
        {
            id: '1',
            title: 'Design System Update',
            description: 'Standardize color palette and typography tokens.',
            icon: '🎨',
            color: 'bg-pink-500',
        },
        {
            id: '2',
            title: 'API Integration',
            description: 'Connect frontend dashboard to GraphQL endpoints.',
            icon: '🔌',
            color: 'bg-blue-500',
        },
        {
            id: '3',
            title: 'User Authentication',
            description: 'Implement OAuth2 flow with Google and GitHub.',
            icon: '🔐',
            color: 'bg-emerald-500',
        },
        {
            id: '4',
            title: 'Performance Optimization',
            description: 'Reduce bundle size and improve LCP score.',
            icon: '⚡',
            color: 'bg-amber-500',
        },
        {
            id: '5',
            title: 'Accessibility Audit',
            description: 'Ensure WCAG 2.1 AA compliance for all forms.',
            icon: '♿',
            color: 'bg-purple-500',
        },
    ];

    const [items, setItems] = useState(INITIAL_ITEMS)

    return (
        <SortableList
            items={items}
            setItems={setItems}
            lockAxis={'y'}
            bounded={false}
            dragHandler={false}
        >
            {items.map((item, index) => {
                return (
                    <SortableItem
                        key={item.id}
                        index={index}
                        item={item}
                    >
                        <h2>{item.title}</h2>
                    </SortableItem>
                );
            })}
        </SortableList>
    )
}

export default Sortable