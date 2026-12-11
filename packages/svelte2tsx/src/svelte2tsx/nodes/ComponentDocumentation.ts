import { Node } from 'estree-walker';
import dedent from 'dedent-js';

/**
 * Add this tag to a HTML comment in a Svelte component and its contents will
 * be added as a docstring in the resulting JSX for the component class.
 */
const COMPONENT_DOCUMENTATION_HTML_COMMENT_TAG = '@component';

export class ComponentDocumentation {
    private componentDocumentation = '';

    handleComment = (node: Node) => {
        if (
            'data' in node &&
            typeof node.data === 'string' &&
            node.data.includes(COMPONENT_DOCUMENTATION_HTML_COMMENT_TAG)
        ) {
            this.componentDocumentation = node.data
                .replace(COMPONENT_DOCUMENTATION_HTML_COMMENT_TAG, '')
                .trim();
        }
    };

    getFormatted() {
        if (!this.componentDocumentation) {
            return '';
        }
        // A `*/` in the documentation (for example from a nested JSDoc block) would end the
        // generated comment early and leave the rest as invalid code, so escape it.
        const documentation = this.componentDocumentation.replace(/\*\//g, '*\\/');
        if (!documentation.includes('\n')) {
            return `/** ${documentation} */\n`;
        }

        const lines = dedent(documentation)
            .split('\n')
            .map((line) => ` *${line ? ` ${line}` : ''}`)
            .join('\n');

        return `/**\n${lines}\n */\n`;
    }
}
