import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';

const plugins = [remarkGfm, remarkBreaks];
const inlineTags = ['strong', 'em', 'del', 'code', 'br', 'a'];
const linkTextTags = inlineTags.filter(tag => tag !== 'a');

type Props = {
  children: string;
  inline?: boolean;
  noLinks?: boolean;
  className?: string;
};

// Keep raw HTML disabled and use react-markdown's default URL safety checks.
export function Markdown({ children, inline, noLinks, className = '' }: Props) {
  const Container = inline ? 'span' : 'div';
  return (
    <Container className={'markdown ' + className}>
      <ReactMarkdown
        skipHtml
        remarkPlugins={plugins}
        allowedElements={inline ? (noLinks ? linkTextTags : inlineTags) : undefined}
        unwrapDisallowed
      >
        {children ?? ''}
      </ReactMarkdown>
    </Container>
  );
}
