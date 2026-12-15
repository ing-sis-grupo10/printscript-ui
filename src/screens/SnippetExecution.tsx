import {OutlinedInput} from "@mui/material";
import {Bòx} from "../components/snippet-table/SnippetBox.tsx";
import {KeyboardEvent, useState} from "react";

type SnippetExecutionProps = {
  lines: string[];
  waiting: boolean;
  onAnswer: (value: string) => void;
}

export const SnippetExecution = ({lines, waiting, onAnswer}: SnippetExecutionProps) => {
  const [input, setInput] = useState<string>("")
  const output = lines.join("\n")

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && waiting) {
      onAnswer(input)
      setInput("")
    }
  };

  return (
    <>
      <Bòx flex={1} minHeight={200} maxHeight={400} overflow={"auto"} bgcolor={'black'} color={'white'} code={output}>
        <pre style={{margin: 0, padding: 10, fontFamily: "monospace", fontSize: 17, whiteSpace: "pre-wrap"}}>
          {output}
        </pre>
      </Bòx>
      <OutlinedInput onKeyDown={handleKeyDown} value={input} onChange={e => setInput(e.target.value)}
                     disabled={!waiting} fullWidth
                     placeholder={waiting ? "Type here and press Enter" : "The snippet is not asking for an input"}/>
    </>
  )
}
