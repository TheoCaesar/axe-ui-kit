import {
  Avatar,
  Button,
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@nexa-ui/react";

export default function HoverCard() {
  return (
    <Popover triggerMode="hover">
      <PopoverTrigger asChild>
        <a href="#ada">@ada</a>
      </PopoverTrigger>
      <PopoverContent arrow size="sm">
        <Avatar name="Ada Lovelace" />
        <PopoverTitle>Ada Lovelace</PopoverTitle>
        <PopoverDescription>Wrote the first program, in 1843.</PopoverDescription>
        <PopoverBody>
          <Button size="sm">Follow</Button>
        </PopoverBody>
      </PopoverContent>
    </Popover>
  );
}
