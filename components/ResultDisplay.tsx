import React from 'react';

interface ResultDisplayProps {
  content: string;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ content }) => {
  const formattedContent = React.useMemo(() => {
    const lines = content.split('\n');
    let inList = false;
    // Fix: Replaced JSX.Element with React.ReactElement to resolve namespace issue.
    const elements: React.ReactElement[] = [];

    lines.forEach((line, index) => {
        const key = `line-${index}`;

        // Close list if current line is not a list item
        if (inList && !line.match(/^(\*|-)\s/)) {
            inList = false;
        }

        // Headings
        if (line.startsWith('### ')) {
            elements.push(<h3 key={key} className="text-xl font-semibold mt-4 mb-2 text-slate-700">{line.substring(4)}</h3>);
        } else if (line.startsWith('## ')) {
            elements.push(<h2 key={key} className="text-2xl font-bold mt-6 mb-3 border-b pb-2 text-slate-800">{line.substring(3)}</h2>);
        } else if (line.startsWith('# ')) {
            elements.push(<h1 key={key} className="text-3xl font-extrabold mt-8 mb-4 border-b-2 pb-2 text-slate-900">{line.substring(2)}</h1>);
        } 
        // Lists
        else if (line.match(/^(\*|-)\s/)) {
            const li = <li key={key} className="text-slate-700" dangerouslySetInnerHTML={{ __html: line.substring(2).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />;
            if (!inList) {
                inList = true;
                elements.push(<ul key={`ul-${index}`} className="list-disc pl-6 my-4 space-y-2">{li}</ul>);
            } else {
                // Find the last ul and append to it
                const lastElement = elements[elements.length - 1];
                if (lastElement && lastElement.type === 'ul') {
                    const newProps = { ...lastElement.props, children: [...lastElement.props.children, li] };
                    elements[elements.length - 1] = React.cloneElement(lastElement, newProps);
                }
            }
        }
        // Code blocks (simple version)
        else if (line.startsWith('`') && line.endsWith('`')) {
            elements.push(<p key={key} className="my-2"><code className="bg-slate-200 text-slate-800 rounded px-2 py-1 font-mono text-sm">{line.substring(1, line.length-1)}</code></p>);
        }
        // Paragraphs
        else if (line.trim() !== '') {
            elements.push(<p key={key} className="my-2 text-slate-600 leading-relaxed" dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />);
        }
    });
    return elements;
  }, [content]);

  return (
    <div className="bg-white p-6 md:p-8 rounded-lg shadow-md mt-6 animate-fade-in transition-opacity duration-500">
      {formattedContent}
    </div>
  );
};

export default ResultDisplay;