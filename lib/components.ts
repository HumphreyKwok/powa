import Pre from "@/components/ui/pre"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import CoursePartList from "@/components/course/course-parts"
import PartArticles from "@/components/course/part-articles"
import Card from "@/components/markdown/card"
import CardGrid from "@/components/markdown/cardgrid"
import { FileTree } from "@/components/markdown/dynamic-filetree"
import { File, Folder } from "@/components/markdown/filetree"
import RoutedLink from "@/components/markdown/link"
import Note from "@/components/markdown/note"
import SqlExercise from "@/components/markdown/sql-exercise"
import { Step, StepItem } from "@/components/markdown/step"

export const components = {
  a: RoutedLink,
  Card,
  CardGrid,
  CoursePartList,
  FileTree,
  Folder,
  File,
  Note,
  PartArticles,
  pre: Pre,
  SqlExercise,
  Step,
  StepItem,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
}
