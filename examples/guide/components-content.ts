export interface ElementGroup {
  readonly label: string;
  readonly items: readonly string[];
}

export interface ComponentFamily {
  readonly label: string;
  readonly exports: string;
  readonly props: string;
  readonly purpose: string;
}

export const elementGroups: readonly ElementGroup[] = [
  {
    label: "Document + metadata",
    items: [
      "Html",
      "Head",
      "Body",
      "Base",
      "LinkElement",
      "Meta",
      "Style",
      "Title",
      "Noscript",
      "Script",
      "Template",
      "Slot",
    ],
  },
  {
    label: "Sections + headings",
    items: [
      "Address",
      "Article",
      "Aside",
      "Div",
      "Footer",
      "H1",
      "H2",
      "H3",
      "H4",
      "H5",
      "H6",
      "Header",
      "Hgroup",
      "Main",
      "Nav",
      "Search",
      "Section",
    ],
  },
  {
    label: "Text semantics",
    items: [
      "A",
      "Abbr",
      "B",
      "Bdi",
      "Bdo",
      "Blockquote",
      "Br",
      "Cite",
      "Code",
      "Data",
      "Dd",
      "Del",
      "Dfn",
      "Dl",
      "Dt",
      "Em",
      "Hr",
      "I",
      "Ins",
      "Kbd",
      "Mark",
      "P",
      "Pre",
      "Q",
      "Rp",
      "Rt",
      "Ruby",
      "S",
      "Samp",
      "Small",
      "Span",
      "Strong",
      "Sub",
      "Sup",
      "Time",
      "U",
      "Var",
      "Wbr",
    ],
  },
  {
    label: "Forms + feedback",
    items: [
      "Button",
      "Datalist",
      "Details",
      "Dialog",
      "Fieldset",
      "Form",
      "Input",
      "Label",
      "Legend",
      "Meter",
      "Optgroup",
      "Option",
      "Output",
      "Progress",
      "Select",
      "Summary",
      "Textarea",
    ],
  },
  {
    label: "Media + embeds",
    items: [
      "Area",
      "Audio",
      "Canvas",
      "Embed",
      "Figcaption",
      "Figure",
      "Iframe",
      "Img",
      "MapElement",
      "ObjectElement",
      "Picture",
      "Source",
      "Track",
      "Video",
    ],
  },
  {
    label: "Lists + tables",
    items: [
      "Caption",
      "Col",
      "Colgroup",
      "Li",
      "Menu",
      "Ol",
      "Table",
      "Tbody",
      "Td",
      "Tfoot",
      "Th",
      "Thead",
      "Tr",
      "Ul",
    ],
  },
];

export const componentFamilies: readonly ComponentFamily[] = [
  {
    label: "Layout",
    exports:
      "Box · Flex · Row · Column · Grid · Cluster · Container · Center · Spacer · AspectRatio",
    props:
      "gap · direction · wrap · columns · rows · maxWidth · gutter · ratio",
    purpose: "Compose common CSS layouts while retaining native div props.",
  },
  {
    label: "Typography",
    exports: "Text · Heading · CodeBlock · Separator · VisuallyHidden",
    props: "as · level · code · language · orientation",
    purpose:
      "Choose semantic text and accessibility behavior without theme styles.",
  },
  {
    label: "Actions",
    exports: "Btn · Link · IconButton",
    props: "type defaults to button · href required · label required",
    purpose:
      "Safer defaults and accessible names on native interactive elements.",
  },
  {
    label: "Fields",
    exports:
      "Field · TextInput · EmailInput · PasswordInput · SearchInput · NumberInput · TextareaInput · SelectInput",
    props: "label · hint · error · fieldProps · items",
    purpose:
      "Connect labels, descriptions, validation state, and native controls.",
  },
  {
    label: "Choices + forms",
    exports: "Checkbox · Radio · Switch · ManagedForm",
    props: "label · hint · fields · onSubmit(values, data)",
    purpose: "Label choice controls and collect repeated form values safely.",
  },
  {
    label: "Collections",
    exports: "List · OrderedList · DescriptionList · Breadcrumbs",
    props: "items · render · key · fallback · term · details · separator",
    purpose: "Render keyed records inside the correct semantic container.",
  },
  {
    label: "Disclosure + status",
    exports: "Disclosure · ModalDialog · Alert · Status",
    props: "summary · open · onDismiss · modal",
    purpose: "Use native disclosure, dialog, and live-region semantics.",
  },
];
