import { Injectable } from '@nestjs/common';
import mjml2html from 'mjml';

@Injectable()
export class NewslettersTemplatesService {
  renderMJML(mjml: string): { html: string; errors: any[] } {
    try {
      const { html, errors } = mjml2html(mjml, {
        keepComments: false,
        minify: true,
        validationLevel: 'soft',
      });
      return { html, errors };
    } catch (error) {
      console.error('MJML Rendering Error:', error);
      return { html: '', errors: [error] };
    }
  }

  /**
   * Generates MJML from a block-based JSON configuration
   * @param config The design configuration (blocks)
   */
  generateMJML(config: any): string {
    const blocks = Array.isArray(config.blocks) ? config.blocks : [];

    const mjmlBlocks = blocks
      .map((block: any) => {
        switch (block.type) {
          case 'heading':
            return `<mj-text align="${block.align || 'center'}" font-size="${block.fontSize || '24px'}" font-weight="bold" color="${block.color || '#1e293b'}">${block.content}</mj-text>`;
          case 'text':
            return `<mj-text font-size="${block.fontSize || '16px'}" line-height="1.5" color="${block.color || '#4b5563'}">${block.content}</mj-text>`;
          case 'image':
            return `<mj-image src="${block.src}" alt="${block.alt || ''}" border-radius="${block.borderRadius || '12px'}" />`;
          case 'button':
            return `<mj-button href="${block.url}" background-color="${block.bgColor || '#4f46e5'}" border-radius="8px" font-weight="bold">${block.content}</mj-button>`;
          case 'divider':
            return `<mj-divider border-width="1px" border-color="${block.color || '#e2e8f0'}" padding-top="20px" padding-bottom="20px" />`;
          case 'spacer':
            return `<mj-spacer height="${block.height || '20px'}" />`;
          default:
            return '';
        }
      })
      .join('\n');

    return `
      <mjml>
        <mj-head>
          <mj-font name="Tajawal" href="https://fonts.googleapis.com/css?family=Tajawal:400,700" />
          <mj-attributes>
            <mj-all font-family="Tajawal, Arial, sans-serif" />
          </mj-attributes>
          <mj-style>
            .btn-shadow { box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); }
          </mj-style>
        </mj-head>
        <mj-body background-color="#f8fafc">
          <mj-section background-color="#ffffff" padding="20px">
            <mj-column>
              ${mjmlBlocks}
            </mj-column>
          </mj-section>
          
          <mj-section padding-top="20px">
            <mj-column>
              <mj-text align="center" font-size="12px" color="#94a3b8">
                &copy; ${new Date().getFullYear()} NexPress SaaS.
                <br/>
                If you no longer wish to receive these emails, you can <a href="{{unsubscribeUrl}}" style="color: #6366f1;">unsubscribe</a>.
              </mj-text>
            </mj-column>
          </mj-section>
        </mj-body>
      </mjml>
    `;
  }
}
